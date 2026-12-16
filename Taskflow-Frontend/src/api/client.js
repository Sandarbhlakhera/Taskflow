import axios from "axios";

const client=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api'});

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

client.interceptors.request.use((cfg)=>{
    const t=localStorage.getItem('tf_token');
    if(t) cfg.headers.Authorization=`Bearer ${t}`;
    return cfg;
});

client.interceptors.response.use(
    (res) => (res.config.envelope ? res.data : res.data.data),
  (err) => {
    const status = err.response?.status;
    if (status === 401 && localStorage.getItem('tf_token')) onUnauthorized();
    return Promise.reject(Object.assign(new Error(err.response?.data?.message || 'Cannot reach the server.'), { status }));
  }
);
export default client;