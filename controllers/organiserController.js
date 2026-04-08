import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";
import { UserModel } from "../models/userModel.js";
import { hashPassword } from "../services/passwordService.js";
const fmtDateOnly = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

export const organiserDashboardPage = async (req, res, next) => {
  try {
    const courses = await CourseModel.list();

    const courseRows = await Promise.all(
      courses.map(async (course) => {
        const sessions = await SessionModel.listByCourse(course._id);

        return {
          id: course._id,
          title: course.title,
          level: course.level,
          type: course.type,
          startDate: fmtDateOnly(course.startDate),
          endDate: fmtDateOnly(course.endDate),
          sessionsCount: sessions.length,
        };
      })
    );

    res.render("organiser_dashboard", {
      title: "Organiser Dashboard",
      courses: courseRows,
      user: req.user,
    });
  } catch (err) {
    next(err);
  }
};

export const showNewCoursePage = (req, res) => {
  res.render("organiser_new_course", {
    title: "Add Course",
    user: req.user,
  });
};

export const postNewCourse = async (req, res) => {
  try {
        const {
      title,
      description,
      level,
      type,
      startDate,
      endDate,
      allowDropIn,
      location,
      price,
    } = req.body;

        if (!title || !description || !level || !type || !startDate || !endDate || !location || !price) {
      return res.status(400).render("organiser_new_course", {
        title: "Add Course",
        user: req.user,
        error: "All fields except drop-in are required.",
        form: req.body,
      });
    }

        await CourseModel.create({
      title: title.trim(),
      description: description.trim(),
      level,
      type,
      startDate,
      endDate,
      allowDropIn: allowDropIn === "on",
      location: location.trim(),
      price: parseFloat(price),
    });

    res.redirect("/organiser");
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const showNewSessionPage = async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    res.render("organiser_new_session", {
      title: "Add Session",
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
      },
    });
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const postNewSession = async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    const { startDateTime, endDateTime, capacity } = req.body;

    if (!startDateTime || !endDateTime || !capacity) {
      return res.status(400).render("organiser_new_session", {
        title: "Add Session",
        user: req.user,
        course: {
          id: course._id,
          title: course.title,
        },
        error: "All fields are required.",
        form: req.body,
      });
    }

    const parsedCapacity = parseInt(capacity, 10);

    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).render("organiser_new_session", {
        title: "Add Session",
        user: req.user,
        course: {
          id: course._id,
          title: course.title,
        },
        error: "Capacity must be at least 1.",
        form: req.body,
      });
    }

    await SessionModel.create({
      courseId: course._id,
      startDateTime: new Date(startDateTime).toISOString(),
      endDateTime: new Date(endDateTime).toISOString(),
      capacity: parsedCapacity,
      bookedCount: 0,
    });

    res.redirect("/organiser");
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const organiserCourseParticipantsPage = async (req, res, next) => {
  try {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    const bookings = await BookingModel.listByCourse(course._id);

    const participantRows = await Promise.all(
      bookings.map(async (booking) => {
        const user = await UserModel.findById(booking.userId);

        return {
          bookingId: booking._id,
          name: user?.name || "Unknown user",
          email: user?.email || "Unknown email",
          type: booking.type,
          status: booking.status,
          createdAt: booking.createdAt
            ? new Date(booking.createdAt).toLocaleString("en-GB", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "",
        };
      })
    );

    res.render("organiser_course_participants", {
      title: "Course Participants",
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
      },
      participants: participantRows,
    });
  } catch (err) {
    next(err);
  }
};

export const postDeleteCourse = async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    await SessionModel.deleteByCourseId(course._id);
    await CourseModel.deleteById(course._id);

    res.redirect("/organiser");
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const organiserManageSessionsPage = async (req, res, next) => {
  try {
    const course = await CourseModel.findById(req.params.id);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    const sessions = await SessionModel.listByCourse(course._id);

    const sessionRows = sessions.map((session) => ({
      id: session._id,
      startDateTime: session.startDateTime
        ? new Date(session.startDateTime).toLocaleString("en-GB", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
      endDateTime: session.endDateTime
        ? new Date(session.endDateTime).toLocaleString("en-GB", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
      capacity: session.capacity,
      bookedCount: session.bookedCount ?? 0,
    }));

    res.render("organiser_manage_sessions", {
      title: "Manage Sessions",
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
      },
      sessions: sessionRows,
    });
  } catch (err) {
    next(err);
  }
};

export const postDeleteSession = async (req, res) => {
  try {
    const session = await SessionModel.findById(req.params.sessionId);

    if (!session) {
      return res.status(404).render("error", {
        title: "Session not found",
        message: "The selected session does not exist.",
      });
    }

    await SessionModel.deleteById(session._id);

    res.redirect(`/organiser/courses/${req.params.id}/sessions`);
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const showEditSessionPage = async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id);
    const session = await SessionModel.findById(req.params.sessionId);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    if (!session) {
      return res.status(404).render("error", {
        title: "Session not found",
        message: "The selected session does not exist.",
      });
    }

    const formatForDateTimeLocal = (iso) => {
      if (!iso) return "";
      const date = new Date(iso);
      const pad = (n) => String(n).padStart(2, "0");

      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());

      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    res.render("organiser_edit_session", {
      title: "Edit Session",
      user: req.user,
      course: {
        id: course._id,
        title: course.title,
      },
      session: {
        id: session._id,
        startDateTime: formatForDateTimeLocal(session.startDateTime),
        endDateTime: formatForDateTimeLocal(session.endDateTime),
        capacity: session.capacity,
        bookedCount: session.bookedCount ?? 0,
      },
    });
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const postEditSession = async (req, res) => {
  try {
    const course = await CourseModel.findById(req.params.id);
    const session = await SessionModel.findById(req.params.sessionId);

    if (!course) {
      return res.status(404).render("error", {
        title: "Course not found",
        message: "The selected course does not exist.",
      });
    }

    if (!session) {
      return res.status(404).render("error", {
        title: "Session not found",
        message: "The selected session does not exist.",
      });
    }

    const { startDateTime, endDateTime, capacity } = req.body;
    const parsedCapacity = parseInt(capacity, 10);

    if (!startDateTime || !endDateTime || !capacity) {
      return res.status(400).render("organiser_edit_session", {
        title: "Edit Session",
        user: req.user,
        error: "All fields are required.",
        course: {
          id: course._id,
          title: course.title,
        },
        session: {
          id: session._id,
          startDateTime,
          endDateTime,
          capacity,
          bookedCount: session.bookedCount ?? 0,
        },
      });
    }

    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).render("organiser_edit_session", {
        title: "Edit Session",
        user: req.user,
        error: "Capacity must be at least 1.",
        course: {
          id: course._id,
          title: course.title,
        },
        session: {
          id: session._id,
          startDateTime,
          endDateTime,
          capacity,
          bookedCount: session.bookedCount ?? 0,
        },
      });
    }

    if (parsedCapacity < (session.bookedCount ?? 0)) {
      return res.status(400).render("organiser_edit_session", {
        title: "Edit Session",
        user: req.user,
        error: "Capacity cannot be lower than the number of booked places.",
        course: {
          id: course._id,
          title: course.title,
        },
        session: {
          id: session._id,
          startDateTime,
          endDateTime,
          capacity,
          bookedCount: session.bookedCount ?? 0,
        },
      });
    }

    await SessionModel.update(session._id, {
      startDateTime: new Date(startDateTime).toISOString(),
      endDateTime: new Date(endDateTime).toISOString(),
      capacity: parsedCapacity,
    });

    res.redirect(`/organiser/courses/${course._id}/sessions`);
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const organiserManageUsersPage = async (req, res, next) => {
  try {
    const users = await UserModel.listAll();

    const rows = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isCurrentUser: user._id === req.user._id,
    }));

    res.render("organiser_manage_users", {
      title: "Manage Users",
      user: req.user,
      users: rows,
    });
  } catch (err) {
    next(err);
  }
};

export const postCreateOrganiser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      const users = await UserModel.listAll();

      return res.status(400).render("organiser_manage_users", {
        title: "Manage Users",
        user: req.user,
        error: "Name, email and password are required.",
        users: users.map((user) => ({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isCurrentUser: user._id === req.user._id,
        })),
        form: {
          name,
          email,
        },
      });
    }

    const existingUser = await UserModel.findByEmail(email.trim().toLowerCase());
    if (existingUser) {
      const users = await UserModel.listAll();

      return res.status(400).render("organiser_manage_users", {
        title: "Manage Users",
        user: req.user,
        error: "A user with that email already exists.",
        users: users.map((user) => ({
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isCurrentUser: user._id === req.user._id,
        })),
        form: {
          name,
          email,
        },
      });
    }

    await UserModel.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password),
      role: "organiser",
    });

    res.redirect("/organiser/users");
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};

export const postDeleteUser = async (req, res) => {
  try {
    const targetUser = await UserModel.findById(req.params.userId);

    if (!targetUser) {
      return res.status(404).render("error", {
        title: "User not found",
        message: "The selected user does not exist.",
      });
    }

    if (targetUser._id === req.user._id) {
      return res.status(400).render("error", {
        title: "Delete blocked",
        message: "You cannot delete your own account while logged in.",
      });
    }

    await UserModel.deleteById(targetUser._id);

    res.redirect("/organiser/users");
  } catch (err) {
    res.status(500).render("error", {
      title: "Error",
      message: err.message,
    });
  }
};