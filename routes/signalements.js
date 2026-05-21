const express = require('express')
const router = express.Router()
const Signalement = require('../models/Signalement')
const auth = require('../middleware/auth')

// Create signalement — pas besoin de token
router.post('/', async (req, res) => {
  try {
    const {
      name,
      phone,
      address,
      degree,
      description,
      categorie,
      location
    } = req.body

    const signalement = new Signalement({
      name,
      phone,
      address,
      degree,
      description,
      categorie,
      location
    })

    await signalement.save()

    res.status(201).json({
      message: '✅ Signalement created successfully',
      signalement
    })
  } catch (err) {
    res.status(500).json({ message: '❌ Server error', error: err.message })
  }
})

// Get all signalements — admin only
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: '❌ Access denied' })
    }

    const signalements = await Signalement.find()
      .sort({ createdAt: -1 })

    res.json(signalements)
  } catch (err) {
    res.status(500).json({ message: '❌ Server error', error: err.message })
  }
})

// Get one signalement
router.get('/:id', auth, async (req, res) => {
  try {
    const signalement = await Signalement.findById(req.params.id)
    if (!signalement) {
      return res.status(404).json({ message: '❌ Signalement not found' })
    }
    res.json(signalement)
  } catch (err) {
    res.status(500).json({ message: '❌ Server error', error: err.message })
  }
})

// Update signalement status — admin only
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: '❌ Access denied' })
    }

    const signalement = await Signalement.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    )

    res.json({
      message: '✅ Signalement updated',
      signalement
    })
  } catch (err) {
    res.status(500).json({ message: '❌ Server error', error: err.message })
  }
})

// Delete signalement — admin only
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: '❌ Access denied' })
    }

    await Signalement.findByIdAndDelete(req.params.id)
    res.json({ message: '✅ Signalement deleted' })
  } catch (err) {
    res.status(500).json({ message: '❌ Server error', error: err.message })
  }
})

module.exports = router