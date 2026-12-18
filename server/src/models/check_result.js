const mongoose = require("mongoose");
const mongoose_check_schema = new mongoose.Schema({
  monitor: {type: mongoose.Schema.Types.ObjectId, ref: "Monitor", required: true},
  status: {type: String, enum: ["up", "down"], required: true},
  status_code: Number,
  resp_time_ms: Number,
  err: String,
  checked_at: {type: Date, default: Date.now}
});

mongoose_check_schema.index({monitor: 1, checked_at: -1});//
mongoose_check_schema.index({checked_at: 1}, {expireAfterSeconds: 2 * 24 * 60 * 60}) //auto delete after 2days,

module.exports = mongoose.model("CheckResult", mongoose_check_schema);