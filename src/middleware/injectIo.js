export function injectIo(io) {
  return (req, _res, next) => {
    req.io = io;
    next();
  };
}
