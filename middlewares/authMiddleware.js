import { getUserFromToken, getAuthCookieName } from "../services/authService.js";

export const attachUserFromToken = async (req, res, next) => {
  try {
    const token = req.cookies[getAuthCookieName()];
    const user = await getUserFromToken(token);

    req.user = user || null;

    res.locals.user = user
      ? {
          ...user,
          isOrganiser: user.role === "organiser",
        }
      : null;

    next();
  } catch (err) {
    next(err);
  }
};