import express from 'express'
import { db } from './prisma/db'

const app = express()
app.use(express.json())

app.get('/users', async (req, res) => {
    const users = await db.orm.public.User.all()
    res.json(users)
})

app.listen(3000)