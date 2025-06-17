import { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { PrismaClient } from "@prisma/client"
import { AppError } from "./errorHandler"

const prisma = new PrismaClient()

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string
        email: string
        orgName: string
      }
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string
      email: string
      orgName: string
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
      orgName: decoded.orgName,
    }

    next()
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' })
  }
}

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    // Get token from Authorization header or cookie
    const authHeader = req.headers.authorization
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : req.cookies.auth_token

    if (!token) {
      throw new AppError(401, "No token provided")
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
    ) as {
      userId: string
    }

    // Verify session in database
    const session = await prisma.session.findFirst({
      where: {
        userId: decoded.userId,
        token,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    })

    if (!session) {
      throw new AppError(401, "Invalid or expired session")
    }

    req.user = session.user
    next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError(401, "Invalid token"))
    } else {
      next(error)
    }
  }
} 