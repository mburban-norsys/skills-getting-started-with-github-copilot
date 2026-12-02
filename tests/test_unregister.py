import copy
import unittest

from fastapi.testclient import TestClient

from src.app import activities, app


class UnregisterTests(unittest.TestCase):
    def setUp(self):
        self.original_activities = copy.deepcopy(activities)
        self.client = TestClient(app)

    def tearDown(self):
        activities.clear()
        activities.update(self.original_activities)
        self.client.close()

    def test_unregister_removes_only_the_selected_participant(self):
        email = "test+student@mergington.edu"
        activities["Chess Club"]["participants"].append(email)

        response = self.client.delete(
            "/activities/Chess%20Club/signup", params={"email": email}
        )

        self.assertEqual(response.status_code, 200)
        self.assertNotIn(email, activities["Chess Club"]["participants"])
        self.assertIn("michael@mergington.edu", activities["Chess Club"]["participants"])

    def test_unregister_unknown_activity_or_participant(self):
        unknown_activity = self.client.delete(
            "/activities/Unknown/signup", params={"email": "student@mergington.edu"}
        )
        unknown_participant = self.client.delete(
            "/activities/Chess%20Club/signup", params={"email": "student@mergington.edu"}
        )

        self.assertEqual(unknown_activity.status_code, 404)
        self.assertEqual(unknown_activity.json()["detail"], "Activity not found")
        self.assertEqual(unknown_participant.status_code, 404)
        self.assertEqual(
            unknown_participant.json()["detail"], "Student not signed up for this activity"
        )
        self.assertEqual(
            activities["Chess Club"]["participants"],
            self.original_activities["Chess Club"]["participants"],
        )
