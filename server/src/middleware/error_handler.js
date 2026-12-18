const err_handler = (err, req, res, next) => { //dedicated error handler as per express framework
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid value" });
  if (err.status_code) return res.status(err.status_code).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
};

module.exports = err_handler;