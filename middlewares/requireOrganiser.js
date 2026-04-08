export const requireOrganiser = (req, res, next) => {
  if (!req.user) {
    return res.redirect("/auth/login");
  }

  if (req.user.role !== "organiser") {
    return res.status(403).render("error", {
      title: "Access denied",
      message: "You do not have permission to access this page.",
    });
  }

  next();
};