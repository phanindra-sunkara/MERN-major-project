const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
      type: String,
      enum: ['student', 'trainer', 'admin'],
      default: 'student'
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    profile: {
      skills: {
        type: [String],
        default: []
      },
      resume: {
        type: String,
        default: ''
      },
      education: {
        type: String,
        default: ''
      },
      experience: {
        type: String,
        default: ''
      },
      phone: {
        type: String,
        default: ''
      },
      bio: {
        type: String,
        default: ''
      }
    }
  },
  {
    timestamps: true
  }
);

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
