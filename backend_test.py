import requests
import sys
import json
from datetime import datetime, timedelta

class TaskManagerAPITester:
    def __init__(self, base_url="https://deadline-tracker-181.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                details = f"Expected {expected_status}, got {response.status_code}"
                if response.text:
                    try:
                        error_data = response.json()
                        details += f" - {error_data.get('detail', response.text[:100])}"
                    except:
                        details += f" - {response.text[:100]}"
                self.log_test(name, False, details)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_get_tasks_empty(self):
        """Test getting tasks when database is empty"""
        return self.run_test("GET /api/tasks (empty)", "GET", "tasks", 200)

    def test_create_task_with_duration(self):
        """Test creating task with duration"""
        task_data = {
            "title": "Test Task with Duration",
            "duration": 60
        }
        return self.run_test("POST /api/tasks (duration)", "POST", "tasks", 201, task_data)

    def test_create_task_with_deadline(self):
        """Test creating task with deadline"""
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        task_data = {
            "title": "Test Task with Deadline",
            "deadline": future_date
        }
        return self.run_test("POST /api/tasks (deadline)", "POST", "tasks", 201, task_data)

    def test_create_task_empty_title(self):
        """Test creating task with empty title (should fail)"""
        task_data = {
            "title": "",
            "duration": 30
        }
        return self.run_test("POST /api/tasks (empty title)", "POST", "tasks", 400, task_data)

    def test_create_task_no_deadline_duration(self):
        """Test creating task without deadline or duration (should fail)"""
        task_data = {
            "title": "Task without deadline or duration"
        }
        return self.run_test("POST /api/tasks (no deadline/duration)", "POST", "tasks", 400, task_data)

    def test_create_task_negative_duration(self):
        """Test creating task with negative duration (should fail)"""
        task_data = {
            "title": "Task with negative duration",
            "duration": -30
        }
        return self.run_test("POST /api/tasks (negative duration)", "POST", "tasks", 400, task_data)

    def test_get_tasks_with_data(self):
        """Test getting tasks after creating some"""
        return self.run_test("GET /api/tasks (with data)", "GET", "tasks", 200)

    def test_update_task_completion(self, task_id):
        """Test toggling task completion status"""
        update_data = {"completed": True}
        return self.run_test(f"PUT /api/tasks/{task_id} (toggle completion)", "PUT", f"tasks/{task_id}", 200, update_data)

    def test_update_task_title(self, task_id):
        """Test updating task title"""
        update_data = {"title": "Updated Task Title"}
        return self.run_test(f"PUT /api/tasks/{task_id} (update title)", "PUT", f"tasks/{task_id}", 200, update_data)

    def test_delete_task(self, task_id):
        """Test deleting a task"""
        return self.run_test(f"DELETE /api/tasks/{task_id}", "DELETE", f"tasks/{task_id}", 200)

    def test_delete_nonexistent_task(self):
        """Test deleting a non-existent task (should return 404)"""
        fake_id = "nonexistent-task-id"
        return self.run_test("DELETE /api/tasks/nonexistent", "DELETE", f"tasks/{fake_id}", 404)

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting Task Manager API Tests")
        print("=" * 50)

        # Test API root
        self.test_api_root()

        # Test getting tasks (initially empty)
        self.test_get_tasks_empty()

        # Test task creation validation
        self.test_create_task_empty_title()
        self.test_create_task_no_deadline_duration()
        self.test_create_task_negative_duration()

        # Test successful task creation
        success1, task1 = self.test_create_task_with_duration()
        success2, task2 = self.test_create_task_with_deadline()

        # Test getting tasks with data
        self.test_get_tasks_with_data()

        # Test task updates if we have valid tasks
        if success1 and 'id' in task1:
            task_id = task1['id']
            self.test_update_task_completion(task_id)
            self.test_update_task_title(task_id)
            self.test_delete_task(task_id)

        # Test deleting non-existent task
        self.test_delete_nonexistent_task()

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return False

def main():
    """Main test execution"""
    tester = TaskManagerAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': f"{(tester.tests_passed/tester.tests_run)*100:.1f}%" if tester.tests_run > 0 else "0%",
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())