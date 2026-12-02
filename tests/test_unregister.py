import pytest


def test_unregister_removes_only_the_selected_participant(client):
    # Arrange
    email = "test+student@mergington.edu"
    client.post("/activities/Chess%20Club/signup", params={"email": email})

    # Act
    response = client.delete(
        "/activities/Chess%20Club/signup", params={"email": email}
    )

    # Assert
    assert response.status_code == 200
    participants = client.get("/activities").json()["Chess Club"]["participants"]
    assert email not in participants
    assert "michael@mergington.edu" in participants


@pytest.mark.parametrize(
    ("activity", "email", "detail"),
    [
        ("Unknown", "student@mergington.edu", "Activity not found"),
        ("Chess Club", "student@mergington.edu", "Student not signed up for this activity"),
    ],
)
def test_unregister_unknown_activity_or_participant(client, activity, email, detail):
    # Arrange
    before = client.get("/activities").json()

    # Act
    response = client.delete(f"/activities/{activity}/signup", params={"email": email})

    # Assert
    assert response.status_code == 404
    assert response.json()["detail"] == detail
    assert client.get("/activities").json() == before


def test_unregister_requires_email(client):
    # Arrange
    before = client.get("/activities").json()

    # Act
    response = client.delete("/activities/Chess%20Club/signup")

    # Assert
    assert response.status_code == 422
    assert client.get("/activities").json() == before
