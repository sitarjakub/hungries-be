import express, { Express } from 'express'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import cors from 'cors'

import posts from './routes/posts.routes'
import users from './routes/users.routes'
import ingredients from './routes/ingredients.route'

dotenv.config()

const app: Express = express()
const port = process.env.PORT ?? 3100
const dbURL = process.env.MONGO_URL ?? ''

app.use(express.json())
app.use(cors())

app.use('/posts', posts)
app.use('/users', users)
app.use('/ingredients', ingredients)

mongoose
    .connect(dbURL)
    .then(() => {
        console.log(`⚡️[server]: Connected to db`)
        app.listen(port, () => {
            console.log(
                `⚡️[server]: Server is running at http://localhost:${port}`
            )
        })
    })
    .catch((err) => {
        console.error(err)
    })
