# Deploy · calmmage.com

- **Branch:** `main`. One branch.
- **Commit & push:** `git push origin main`. That push triggers Vercel production deployment.
- **Where:** Vercel project `calmmages-projects/calmmage` (`prj_5wSGrpDvjkdE6reGLTwoZEUrAgqU`, root directory `web/`), serving `https://calmmage.com`.
- **How:**
  1. `cd web && npm run typecheck && npm run build`
  2. `git push origin main` (Vercel Git integration deploys automatically), or explicitly run `cd web && vercel deploy --prod --yes`.
- **Check:**
  - `cd web && vercel ls` shows the latest Production deployment `● Ready` matching `git rev-parse HEAD`.
  - `curl -sI https://calmmage.com/art` returns `HTTP/2 200` and the live `/art` gallery renders cleanly.
