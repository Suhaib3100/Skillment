import { Router } from "express"
import { PrismaClient } from "@prisma/client"
import { authenticateToken } from "../middleware/auth"
import multer from "multer"
import { uploadToBlob, deleteBlob, ensureContainerExists } from "../utils/azure-storage"

const router = Router()
const prisma = new PrismaClient()

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Only image files are allowed'))
    }
  }
})

// Ensure Azure container exists on startup
ensureContainerExists().catch(console.error)

// Upload organization logo (Azure Blob Storage)
router.post("/logo", authenticateToken, upload.single('logo'), async (req, res) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" })
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" })
    }

    // Get user with organization (include all fields)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    })

    if (!user?.organization) {
      return res.status(404).json({ success: false, error: "Organization not found" })
    }

    // Explicitly type the organization object
    const organization = user.organization as { id: string; name: string; type: string; size: string; logo: string | null; }

    // Delete old logo from Azure if exists
    if (organization.logo) {
      try {
        await deleteBlob(organization.logo)
      } catch (error) {
        console.error('Error deleting old logo from Azure:', error)
        // Continue with upload even if delete fails
      }
    }

    // Upload new logo to Azure Blob Storage
    const logoUrl = await uploadToBlob(req.file)

    // Update organization with new logo URL
    const updatedOrg = await prisma.organization.update({
      where: { id: organization.id },
      data: {
        logo: logoUrl
      }
    })

    return res.json({
      success: true,
      data: {
        logoUrl: updatedOrg.logo
      }
    })
  } catch (error) {
    console.error("Error uploading logo to Azure:", error)
    return res.status(500).json({ success: false, error: "Internal server error" })
  }
})

// Get organization settings
router.get("/settings", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" })
    }

    // Get user with organization (include all fields)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    })

    if (!user?.organization) {
      return res.status(404).json({ success: false, error: "Organization not found" })
    }

    // Explicitly type the organization object
    const organization = user.organization as { id: string; name: string; type: string; size: string; logo: string | null; }

    return res.json({
      success: true,
      data: {
        name: organization.name,
        type: organization.type,
        size: organization.size,
        subdomain: organization.name,
        logo: organization.logo
          ? (organization.logo.startsWith('http') ? organization.logo : `/uploads/logos/${organization.logo}`)
          : null,
        emailSignature: "Best regards,\n" + organization.name + " Team\nhttps://" + organization.name + ".skillment.in",
        theme: "modern" // Default theme
      }
    })
  } catch (error) {
    console.error("Error fetching organization settings:", error)
    return res.status(500).json({ success: false, error: "Internal server error" })
  }
})

// Update organization settings
router.put("/settings", authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ success: false, error: "Unauthorized" })
    }

    const { name, type, size, emailSignature, theme } = req.body

    // Get user with organization (include all fields)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    })

    if (!user?.organization) {
      return res.status(404).json({ success: false, error: "Organization not found" })
    }

    // Explicitly type the organization object
    const organization = user.organization as { id: string; name: string; type: string; size: string; logo: string | null; }

    // Update organization
    const updatedOrg = await prisma.organization.update({
      where: { id: organization.id },
      data: {
        name,
        type,
        size
      }
    })

    return res.json({
      success: true,
      data: {
        name: updatedOrg.name,
        type: updatedOrg.type,
        size: updatedOrg.size,
        subdomain: updatedOrg.name,
        logo: updatedOrg.logo
          ? (updatedOrg.logo.startsWith('http') ? updatedOrg.logo : `/uploads/logos/${updatedOrg.logo}`)
          : null,
        emailSignature,
        theme
      }
    })
  } catch (error) {
    console.error("Error updating organization settings:", error)
    return res.status(500).json({ success: false, error: "Internal server error" })
  }
})

// Validate organization name availability
router.get("/validate/:orgName", async (req, res) => {
  try {
    const { orgName } = req.params

    console.log(`Backend: Received validation request for orgName: "${orgName}"`)

    // Check if organization name is valid format
    const orgNameRegex = /^[a-zA-Z0-9-]+$/
    if (!orgNameRegex.test(orgName)) {
      console.log(`Backend: Invalid orgName format: "${orgName}"`)
      return res.status(400).json({
        success: false,
        error: "Organization name can only contain letters, numbers, and hyphens"
      })
    }

    // Check if organization name is taken
    const existingOrg = await prisma.organization.findFirst({
      where: {
        name: orgName
      }
    })

    console.log(`Backend: Found existing org: ${existingOrg ? JSON.stringify(existingOrg.name) : "None"}`)

    return res.json({
      success: true,
      available: !existingOrg,
      message: existingOrg ? "Organization name is already taken" : "Organization name is available"
    })
  } catch (error) {
    console.error("Backend: Error validating organization name:", error)
    return res.status(500).json({ success: false, error: "Internal server error" })
  }
})

export default router 