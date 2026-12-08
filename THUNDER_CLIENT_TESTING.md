# MediSlot Thunder Client Testing

Use these requests after MongoDB and both applications are running.
Create an environment named `MediSlot` with `baseUrl=http://localhost:5000/api/v1`.
Save tokens as `patientToken` and `doctorToken`.

## 1. Patient registration

- Method: POST
- URL: `{{baseUrl}}/auth/register`
- Body:

```json
{
  "name": "Rohan Verma",
  "email": "rohan@example.com",
  "password": "Patient123",
  "phone": "9876543210",
  "role": "doctor"
}
```

Expected: 201. Save `response.token` as `patientToken`. The returned role must be `patient`, proving submitted role values are ignored.

## 2. Login

- Method: POST
- URL: `{{baseUrl}}/auth/login`
- Body:

```json
{
  "email": "rohan@example.com",
  "password": "Patient123"
}
```

Expected: 200. Save the token.

## 3. Doctor list

- Method: GET
- URL: `{{baseUrl}}/doctors`
- Repeat three times. The first should include `X-Cache: MISS`; later repeated requests should include `X-Cache: HIT`.

## 4. Successful booking

- Method: POST
- URL: `{{baseUrl}}/appointments`
- Authorization: `Bearer {{patientToken}}`
- Body:

```json
{
  "doctorId": "<available-doctor-id>",
  "date": "<future-date-YYYY-MM-DD>",
  "timeSlot": "09:00",
  "visitType": "in-person",
  "fee": 1
}
```

Expected: 201. The returned fee must come from the doctor consultation fee, and submitted `fee: 1` must be ignored. Save the appointment `_id`.

## 5. Double booking

Repeat the exact booking request.

Expected: 409 with a message that the slot is already booked.

## 6. Unauthorized access

- Method: GET
- URL: `{{baseUrl}}/appointments/my`

Expected: 401 because no Authorization header is sent.

## 7. Forbidden access

- Method: PATCH
- URL: `{{baseUrl}}/appointments/<appointment-id>/status`
- Authorization: `Bearer {{patientToken}}`
- Body:

```json
{"status":"checked-in"}
```

Expected: 403.

## 8. Cancel appointment

- Method: PATCH
- URL: `{{baseUrl}}/appointments/<appointment-id>/cancel`
- Authorization: `Bearer {{patientToken}}`

Expected: 200 and status `cancelled`.

## 9. Doctor availability update

- Method: PATCH
- URL: `{{baseUrl}}/doctors/<doctor-id>`
- Authorization: `Bearer {{doctorToken}}`
- Body:

```json
{"isAvailable":false}
```

Expected: 200. Then GET doctors once: `X-Cache` should be MISS, followed by HIT. Restore `isAvailable:true` and repeat.

## 10. Status transitions

Use a new booked appointment and a doctor token.

PATCH `/appointments/<appointment-id>/status` with `checked-in`, then `in-consultation`, then `completed`.
Expected: each valid step returns 200. Then send the skipped or backward step; expected: 400.

## 11. Background reminder

Create a new appointment. Observe the backend terminal:

- POST request completion log appears first.
- `[REMINDER] start` appears immediately after the booking.
- `[REMINDER] done` appears approximately two seconds later.
