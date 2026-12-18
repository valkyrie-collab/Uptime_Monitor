module.exports = (fn) => (req, res, next) => Promise.resolve(
  fn(req, res, next)
).catch(next); //automatically forwards err preventing our app from crashing

