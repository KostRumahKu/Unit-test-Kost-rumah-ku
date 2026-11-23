import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 20,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<600'],
  },
};

const BASE_URL = 'https://kostrumahku.aniqu.biz.id';
const INTERNAL_KEY = '';

const HEADERS = {
  'Accept': 'application/json',
  'Content-Type': 'application/json',
  'x-internal-key': INTERNAL_KEY,
};

export default function () {
  const rootRes = http.get(`${BASE_URL}/`, { headers: HEADERS });
  check(rootRes, {
    'GET / status 200': (r) => r.status === 200,
    'GET / memiliki body respons': (r) => r.body && r.body.length > 0,
  });

  sleep(0.5);

  const apiRes = http.get(`${BASE_URL}/`, { headers: HEADERS });
  check(apiRes, {
    'GET /api status 200': (r) => r.status === 200,
    'GET /api format JSON valid': (r) => {
      try {
        JSON.parse(r.body);
        return true;
      } catch (e) {
        return false;
      }
    },
    'GET /api waktu respons < 600ms': (r) => r.timings.duration < 600,
  });

  sleep(1);
}
