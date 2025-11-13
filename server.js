import express from 'express';
import { poolPromise } from './dbConfig.js';
import userRoutes from './routers/userRoutes.js';
import questionRoutes from "./routers/questionRoutes.js";
import photoEvaluationRoute from "./routers/photoEvaluationRoute.js";

const app = express();
app.use(express.json());

// mount user routes

app.use('/api/users', userRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/evaluate/photo", photoEvaluationRoute);

//SQL Server Connection - Nov 2025
// initialize DB connection via poolPromise (no top-level await required)
(async function initDb() {
    try {
        const pool = await poolPromise;
        if (pool && pool.connected) {
            console.log('Connected to SQL Server');
        }
    } catch (err) {
        console.error('DB Connection Failed:', err);
    }
})();

app.get('/', (req, res) => {
    res.send('Server is running...');
});

app.listen(5000, () => console.log('Server started on port 5000'));
