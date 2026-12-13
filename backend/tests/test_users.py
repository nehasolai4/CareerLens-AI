
def create_test_user(client, email="test@example.com"):
    """Helper function to create a user for testing."""

    return client.post(
        "/users",
        json={
            "email": email,
            "full_name": "Test User"
        }
    )


# TEST 1: Create a user
def test_create_user(client):

    response = create_test_user(client)

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == "test@example.com"
    assert data["full_name"] == "Test User"
    assert "id" in data
    assert "created_at" in data


# TEST 2: Retrieve all users
def test_get_users(client):

    create_test_user(client, "user1@example.com")
    create_test_user(client, "user2@example.com")

    response = client.get("/users")

    assert response.status_code == 200
    assert len(response.json()) == 2


# TEST 3: Retrieve a specific user
def test_get_user_by_id(client):

    create_response = create_test_user(client)
    user_id = create_response.json()["id"]

    response = client.get(f"/users/{user_id}")

    assert response.status_code == 200
    assert response.json()["id"] == user_id
    assert response.json()["email"] == "test@example.com"


# TEST 4: Update a user
def test_update_user(client):

    create_response = create_test_user(client)
    user_id = create_response.json()["id"]

    response = client.patch(
        f"/users/{user_id}",
        json={
            "full_name": "Updated User"
        }
    )

    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated User"


# TEST 5: Delete a user
def test_delete_user(client):

    create_response = create_test_user(client)
    user_id = create_response.json()["id"]

    response = client.delete(f"/users/{user_id}")

    assert response.status_code == 200

    # Verify that the user no longer exists
    get_response = client.get(f"/users/{user_id}")

    assert get_response.status_code == 404


# TEST 6: Prevent duplicate email registration
def test_duplicate_email(client):

    first_response = create_test_user(client)
    second_response = create_test_user(client)

    assert first_response.status_code == 201
    assert second_response.status_code == 409



# TEST 7: Reject invalid email
def test_invalid_email(client):
    response = client.post(
        "/users",
        json={
            "email": "not-an-email",
            "full_name": "Test User"
        }
    )

    assert response.status_code == 422


# TEST 8: Return 404 for a nonexistent user
def test_user_not_found(client):
    response = client.get(
        "/users/00000000-0000-0000-0000-000000000000"
    )

    assert response.status_code == 404


# TEST 9: Reject an invalid user ID
def test_invalid_user_id(client):
    response = client.get("/users/not-a-uuid")

    assert response.status_code == 422


# TEST 10: Prevent updating to an existing email
def test_update_duplicate_email(client):
    create_test_user(client, "first@example.com")
    second_response = create_test_user(client, "second@example.com")

    second_id = second_response.json()["id"]

    response = client.patch(
        f"/users/{second_id}",
        json={"email": "first@example.com"}
    )

    assert response.status_code == 409

    # Confirm the original email was preserved after rollback
    get_response = client.get(f"/users/{second_id}")
    assert get_response.json()["email"] == "second@example.com"


# TEST 11: Return 404 when updating a nonexistent user
def test_update_nonexistent_user(client):
    response = client.patch(
        "/users/00000000-0000-0000-0000-000000000000",
        json={"full_name": "Updated Name"}
    )

    assert response.status_code == 404


def test_update_email_to_null(client):
    create_response = create_test_user(client)
    user_id = create_response.json()["id"]

    response = client.patch(
        f"/users/{user_id}",
        json={"email": None}
    )

    assert response.status_code == 422