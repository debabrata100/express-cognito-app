
# Create user pool
```
aws --endpoint-url=http://localhost:4566 cognito-idp create-user-pool \
  --pool-name ecommerce-user-pool
```
# Verify User Pool
```
aws --endpoint-url=http://localhost:4566 cognito-idp list-user-pools --max-results 10
```
# Lists users
```aws --endpoint-url=http://localhost:4566 cognito-idp list-users \
  --user-pool-id <cognito pool id>
  ```

# confirm congnito signup
```aws --endpoint-url=http://localhost:4566 cognito-idp admin-confirm-sign-up \
  --user-pool-id us-east-1_f00597e9aabe4fd29f5a687fb1ffb214 \
  --username test@example.com
```

# Migrate using flyway
```
docker compose run --rm flyway migrate
```

'
  App Client depends on User Pool. User Pool defines identity store, while App Client defines access permissions and authentication flows for an application.
'
# follow ups
phase-3 step 9

