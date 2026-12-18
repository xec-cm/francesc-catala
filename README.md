# Francesc Català-Moll - Personal Website

This is the source code for my personal website, built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com), and TypeScript.

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/           # Static assets
├── src/
│   ├── components/   # UI Components (Hero, Projects, etc.)
│   ├── layouts/      # Page layouts
│   ├── pages/        # Route definitions
│   └── data/         # Content data (JSON)
└── package.json
```

## 🧞 Development Commands

All commands are run from the root of the project, from a terminal:

| Command           | Action                                      |
| :---------------- | :------------------------------------------ |
| `pnpm install --frozen-lockfile` | Installs the locked dependencies |
| `pnpm run dev`     | Starts local dev server at `localhost:4321` |
| `pnpm run build`   | Build your production site to `./dist/`     |
| `pnpm run preview` | Preview your build locally                  |
| `pnpm run verify` | Build and test the site locally with Playwright and axe |
| `pnpm run share-card` | Recreate the 1200 × 630 social image from an existing build |

Use the pnpm version in `package.json`. The browser scripts use Playwright Chromium or locally installed Chrome. If neither is installed, run `pnpm exec playwright install chromium` once.

To check a change, run `pnpm run verify` and then `pnpm run preview --host 127.0.0.1 --port 4321`. Pick a free port if another preview is running. Astro preview serves the static build. Test the 301, 404 and 410 responses with Nginx using `nginx.conf`.

After editing the hero, run `pnpm run build && pnpm run share-card && pnpm run verify` so the new image is included in `dist/`.

If pnpm reports a TLS certificate error on macOS, run the command with `NODE_OPTIONS=--use-system-ca`.

## 🚢 Deployment

The site is deployed using a Docker-based pipeline with automated CI/CD via GitHub Actions.

### Architecture

-   **Web Server**: Nginx (Alpine) serving the static Astro build.
-   **Reverse Proxy**: Traefik (handles SSL/TLS automatically via Let's Encrypt).
-   **Auto-Updates**: Watchtower (checks for new images and updates containers).
-   **Registry**: Docker Hub.

### CI/CD Pipeline

The project includes a GitHub Action (`.github/workflows/docker-publish.yml`) that triggers on push to `master`.

1.  **Build**: Compiles the Astro site.
2.  **Containerize**: Builds a Docker image.
3.  **Push**: Pushes the image to Docker Hub (`francesccatala/francesc-catala:latest`).

### Contact form

The existing workflow uses `DOCKER_USERNAME` and `DOCKER_PASSWORD` for Docker Hub. It forwards the optional `WEB3FORMS_ACCESS_KEY` to the Docker build. Astro embeds this form identifier in the static HTML, where it is visible to visitors. Use only a Web3Forms public access key. Changing it requires rebuilding the image.

Local previews simulate validation without submitting messages. On the two production hostnames, JavaScript and a configured form key enable submission. Otherwise visitors can email directly. Review `src/pages/privacy.astro` and the recipient account before enabling delivery.

### Production setup

Copy `docker-compose.yml` and `.env.example` to the server. Create a private `.env` from the example. Set `ACME_EMAIL` for certificate notifications and optionally set `SITE_TAG` to an existing image tag. The default is `latest`. The Compose environment controls the proxy and image selection. Form configuration happens during the image build.

Run `docker compose config --quiet` to validate the file, then `docker compose up -d` to apply it when ready. Traefik listens on ports 80 and 443 with the dashboard disabled. Watchtower checks for image updates once a minute. Changes to Compose or Traefik settings must be applied on the server separately from publishing a new web image.

Keep the domain settings in `astro.config.mjs`, `docker-compose.yml`, `nginx.conf` and `src/pages/contact.astro` in sync.
