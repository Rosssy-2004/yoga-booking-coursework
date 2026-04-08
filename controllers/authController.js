import {
  registerUser,
  loginUser,
  createAuthToken,
  getAuthCookieName,
} from "../services/authService.js";

const cookieName = getAuthCookieName();

function setAuthCookie(res, token) {
  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export const showLoginPage = (req, res) => {
  res.render("login", {
    title: "Login",
  });
};

export const showRegisterPage = (req, res) => {
  res.render("register", {
    title: "Register",
  });
};

export const postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = await registerUser({
      name,
      email,
      password,
      role: "student",
    });

    const token = createAuthToken(user);
    setAuthCookie(res, token);

    res.redirect("/");
  } catch (err) {
    res.status(400).render("register", {
      title: "Register",
      error: err.message,
      form: {
        name: req.body.name,
        email: req.body.email,
      },
    });
  }
};

export const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await loginUser({ email, password });
    const token = createAuthToken(user);
    setAuthCookie(res, token);

    res.redirect("/");
  } catch (err) {
    res.status(400).render("login", {
      title: "Login",
      error: err.message,
      form: {
        email: req.body.email,
      },
    });
  }
};

export const postLogout = (req, res) => {
  res.clearCookie(cookieName);
  res.redirect("/");
};