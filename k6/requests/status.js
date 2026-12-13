import http from 'k6/http';
import { params, url } from '../utils/http.js';

export const consultarStatus = () => http.get(url('/status'), params('GET /status'));
