# Kringle & Co. — Secret Santa Gift Matchmaker

A full-stack Secret Santa Gift Matchmaker powered by **Gemini Flash** (`@google/genai` Interactions API). Barnaby Beans—your cheerful, slightly overcaffeinated holiday gift concierge—gathers the recipient's hobbies, age, euro (€) budget, and desired vibe (`Practical`, `Funny`, `Sentimental`, or `Techy`), then curates 3 tailored gift ideas strictly within budget alongside explanations and copyable gift-tag messages.

## Architecture & Security

- **Server-Side Gemini API**: All `@google/genai` SDK calls execute exclusively on the Express backend (`/api/matchmaker`, `/api/concierge-refine`), keeping `GEMINI_API_KEY` out of browser bundles.
- **Model Resilience**: Uses `gemini-4-hydrogen` (Gemini Flash) with automatic fallback to `gemini-3.5-flash-lite` on transient upstream errors (`503`, `429`, `404`, `500`).
- **Input Validation & Budget Guardrails**: All inputs are validated and sanitized server-side, JSON outputs follow strict schemas, and prices are verified to remain within the user's euro (€) budget ceiling.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `GEMINI_API_KEY` in your environment (or **Settings > Secrets** in AI Studio):
   ```bash
   export GEMINI_API_KEY="your-api-key"
   ```
3. Start the unified Express + Vite dev server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Google Cloud Run Deployment

1. Enable required APIs and create your Secret Manager secret:
   ```bash
   gcloud services enable run.googleapis.com secretmanager.googleapis.com

   gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"
   echo -n "YOUR_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

   gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
     --member="serviceAccount:YOUR_PROJECT_NUMBER-compute@developer.gserviceaccount.com" \
     --role="roles/secretmanager.secretAccessor"
   ```
2. Deploy to Cloud Run:
   ```bash
   gcloud run deploy kringle-matchmaker \
     --source . \
     --region europe-west1 \
     --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
     --allow-unauthenticated
   ```
3. Apply the verification label if participating in the Cloud Run AI challenge:
   ```bash
   gcloud run services update kringle-matchmaker \
     --update-labels=dev-tutorial=cloud-run-ai-challenge \
     --region=europe-west1
   ```
