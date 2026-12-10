import express, { type Request, type Response } from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { YSocketIO } from "y-socket.io/dist/server"
import { ApiError } from "./utils/ApiError.js";

const app = express();

const httpServer = createServer(app);


const io = new Server(httpServer,
    {
        cors: {
            origin: '*',
            methods: ["GET", "POST"]
        }
    }
)

app.use(express.static("public"))
const ySocketIO = new YSocketIO(io);
ySocketIO.initialize();

app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        message: "Server is running",
        success: true,
    })

});


app.get('/Error', (req: Request, res: Response) => {
    throw new ApiError(500, "Error while fetching the data");
})
httpServer.listen(4000, () => console.log(`server started on ${4000} `))