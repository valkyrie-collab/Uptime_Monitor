const mongoose = require("mongoose");
const mongoose_schema = new mongoose.Schema({
  name: {type: String, required: [true, "Name is required"], trim: true, maxlength: 80},
  url: {type: String, required: [true, "URL is required"], trim: true, validate: {
    validator: (v) => {
      try { return ["http:", "https:"].includes(new URL(v).protocol) } //checks if the url is valid and returns boolean value
      catch(err) { return false }
    },
    message: "URL must be valid starting with http or https address" },
  }, 
  interval_min: {type: Number, enum: [1, 5, 10, 25, 40, 60], default: 5},
  is_active: {type: Boolean, default: true},
  last_status: {type: String, enum: ["up", "down", "unknown"], default: "unknown"},
  last_checked_at: Date,
  last_resp_time_ms: Number,
}, {timestamps: true});

module.exports = mongoose.model("Monitor", mongoose_schema);