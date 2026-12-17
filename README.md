# KoALa Project

Welcome to the KoALa project.

## Local Development

### Prerequisites

- Install [Node.js](https://nodejs.org) 18 LTS version
- Clone this reposistory

### Setup

To install the KoALa app on your local mashine, open a terminal window and run the following command:

```Bash
npm install
```

### Start Frontend

```Bash
nx serve koala-frontend
```

Open the url http://localhost:4200 in a browser

### Start Backend

```Bash
nx serve api
```

Open the url http://localhost:3333/graphql in a browser

### Run Backend E2E tests

```Bash
 nx e2e api
```

To update the test snapshots, when the test data has changed:

```Bash
 nx e2e api -u
```

### Generate GraphQL Angular Types/Requests

```Bash
nx serve api
npm run codegen
```

## Frontend Configuration

The frontend image is the same for every installation. At startup the production build derives all URLs from the
current origin, assuming the reverse proxy serves the frontend under `/app`, the API under `/api` and GraphQL under
`/graphql` on the same domain:

| Setting               | Default                            |
| --------------------- | ---------------------------------- |
| `baseUrl`             | `<origin>/app`                     |
| `graphqlBaseUrl`      | `<origin>`                         |
| `wsBaseUrl`           | `<origin>` with `ws(s)://`         |
| `samlUrl`             | `<origin>/api/auth/sso/saml/login` |
| `apiUrl`              | `<origin>/api`                     |
| `showSAMLLoginOption` | `false`                            |
| `samlUrlOption`       | `''`                               |

To override any of these values, mount a `config.json` into the frontend container next to `index.html`:

```json
{
  "showSAMLLoginOption": true,
  "samlUrlOption": "https://koala.example.org/api/auth/sso/saml/option/login"
}
```

```yaml
frontend:
  volumes:
    - ./config.json:/usr/share/nginx/html/config.json:ro
```

Development builds (`nx serve`) use the values from `apps/koala-frontend/src/environments/environment.ts` instead.
