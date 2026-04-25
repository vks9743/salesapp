# WhatsApp Sales Chatbot SaaS

Production-ready full-stack SaaS starter for handling WhatsApp sales chats, AI-assisted conversion, order management, payment verification, and printable waybills.

## Folder structure

```text
/backend
  /.env.example
  /controllers
    dashboardController.js
    orderController.js
    paymentController.js
    webhookController.js
  /models
    ChatSession.js
    Order.js
  /routes
    dashboardRoutes.js
    orderRoutes.js
    paymentRoutes.js
    webhookRoutes.js
  /services
    cloudinaryService.js
    openaiService.js
    salesAssistantService.js
    waybillService.js
    whatsappService.js
  /utils
    asyncHandler.js
  package.json
  server.js
/frontend
  /.env.example
  /src
    /components
      LoadingSpinner.jsx
      OrderTable.jsx
      PageHeader.jsx
      Sidebar.jsx
      StatCard.jsx
      StatusBadge.jsx
    /pages
      DashboardPage.jsx
      OrdersPage.jsx
      PaymentsPage.jsx
    /services
      api.js
    App.jsx
    index.css
    main.jsx
  index.html
  package.json
  postcss.config.js
  tailwind.config.js
  vite.config.js
/n8n
  README.md
/render.yaml
README.md
```

## Features

- WhatsApp webhook receiver for Meta Cloud API
- OpenAI-powered sales reply generation with intent detection
- Conversation history storage per WhatsApp customer
- Automatic order creation after confirmed checkout
- Cloudinary-based payment slip upload handling
- Admin dashboard with stats, filters, and review queues
- jsPDF waybill generation with browser print support
- Optional n8n-based AI sales workflow integration

## Backend setup

1. Open a terminal in `backend`.
2. Copy `.env.example` to `.env`.
3. Install dependencies:

```bash
npm install
```

4. Run the API:

```bash
npm run dev
```

The backend will start on `http://localhost:5000`.

## Frontend setup

1. Open a second terminal in `frontend`.
2. Copy `.env.example` to `.env`.
3. Install dependencies:

```bash
npm install
```

4. Run the dashboard:

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`.

## Required environment variables

### Backend

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/whatsapp-sales-saas
FRONTEND_URL=http://localhost:5173

OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o-mini
N8N_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
N8N_TIMEOUT_MS=25000

WHATSAPP_TOKEN=your_meta_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token
WHATSAPP_API_VERSION=v21.0

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Frontend

```env
VITE_API_URL=http://localhost:5000/api
```

## API endpoints

- `GET /api/health`
- `GET /api/webhook`
- `POST /api/webhook`
- `POST /api/send-message`
- `POST /api/create-order`
- `GET /api/orders`
- `POST /api/orders/status`
- `GET /api/payments`
- `POST /api/payment-slip`
- `POST /api/verify-payment`
- `POST /api/generate-waybill`
- `GET /api/dashboard/stats`

## Notes

- Configure the WhatsApp webhook in Meta using `GET /api/webhook` for verification and `POST /api/webhook` for incoming events.
- Use a public tunnel like ngrok or Cloudflare Tunnel during local webhook testing.
- If `OPENAI_API_KEY` is missing, the chatbot falls back to a safe manual-sales prompt instead of failing.
- If `N8N_WEBHOOK_URL` is set, the backend forwards incoming chat context to n8n and uses the n8n response as the chatbot reply.
- Full n8n workflow setup instructions are in `n8n/README.md`.

## Deployment

Recommended live setup:

- Frontend: Vercel
- Backend API: Render
- Database: MongoDB Atlas

### Render backend

This repo includes `render.yaml` for the backend service.

1. In Render, create a new Blueprint or Web Service from this GitHub repo.
2. Use `backend` as the root directory if Render asks.
3. Set these environment variables in Render:

```env
MONGODB_URI=your_atlas_connection_string
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4o-mini
FRONTEND_URL=https://your-frontend-domain.vercel.app
FRONTEND_URLS=https://your-frontend-domain.vercel.app,http://localhost:5173
WHATSAPP_TOKEN=your_meta_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token
WHATSAPP_API_VERSION=v21.0
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
N8N_WEBHOOK_URL=
N8N_WEBHOOK_SECRET=
N8N_TIMEOUT_MS=25000
```

Render requires your app to bind to the runtime port. Render documents that web services must listen on the provided port and default to `10000`. This app already reads `PORT` from the environment. [Render web services docs](https://render.com/docs/web-services) [Render env docs](https://render.com/docs/configure-environment-variables)

### Vercel frontend

This repo includes `frontend/vercel.json`.

1. In Vercel, import this GitHub repo.
2. Set the root directory to `frontend`.
3. Set:

```env
VITE_API_URL=https://your-render-backend.onrender.com/api
```

Vercel supports Vite projects directly and can deploy from the project directory. [Vercel Vite docs](https://vercel.com/docs/frameworks/vite)
