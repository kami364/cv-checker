# CV Checker

A public CV and job-description matching tool that runs on Netlify.

## Features

- CV and job description text input
- AI-generated match estimate
- Existing fit, gaps, improvements, and next edits
- 30,000-character limit per text field
- API key kept securely in the Netlify environment

## Deploy to Netlify

1. Import this GitHub repository into Netlify.
2. Netlify will use `netlify.toml` automatically.
3. In **Site configuration > Environment variables**, add:
   - `OPENROUTER_API_KEY` = your OpenRouter API key
4. Deploy the site.

The page is available at the Netlify site URL, and the API function is at
`/.netlify/functions/cv-review`.
