# User Management (Axios + Tailwind)

Simple user management frontend using Axios and Tailwind:

- Get users
- Create user
- Update user
- Delete user

## Files

- `index.html` - UI with Tailwind CSS (CDN)
- `app.js` - Axios API calls, runtime base URL config, and CRUD logic

## Configure API

You can set API URL directly in the page:

- Enter URL in **API Configuration**
- Click **Save URL**

It is saved in browser local storage.

Default API URL is set to:

- `https://68a04cea6e38a02c58184c4b.mockapi.io`

You can paste either:

- `https://68a04cea6e38a02c58184c4b.mockapi.io`
- `https://68a04cea6e38a02c58184c4b.mockapi.io/users`

You can also change endpoint paths in `app.js` under:

- `API_CONFIG.endpoints`

Default endpoint mapping:

- `GET /users`
- `POST /users`
- `PUT /users/:id`
- `DELETE /users/:id`

If your backend uses different paths, just update `API_CONFIG.endpoints`.

## Network Error on Save

If you see `Save failed: Network Error`:

- Check API URL is correct (example: `http://localhost:3000`)
- Ensure backend is running
- Ensure backend allows CORS for your frontend origin
- If opening via `file://`, prefer running from a local server

## Run

Open `index.html` directly in browser, or serve the folder with a static server.
