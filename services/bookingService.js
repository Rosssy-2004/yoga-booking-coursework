import { CourseModel } from "../models/courseModel.js";
import { SessionModel } from "../models/sessionModel.js";
import { BookingModel } from "../models/bookingModel.js";

const canReserveAll = (sessions) =>
  sessions.every((s) => (s.bookedCount ?? 0) < (s.capacity ?? 0));

export async function bookCourseForUser(userId, courseId) {
  const course = await CourseModel.findById(courseId);
  if (!course) throw new Error("Course not found");

  const existingCourseBooking = await BookingModel.findActiveCourseBooking(userId, courseId);
  if (existingCourseBooking) {
    throw new Error("You have already booked this course");
  }

  const existingBookings = await BookingModel.listByUser(userId);
  const existingSessionBookingForCourse = existingBookings.find(
    (b) =>
      b.courseId === courseId &&
      b.type === "SESSION" &&
      (b.status === "CONFIRMED" || b.status === "WAITLISTED")
  );

  if (existingSessionBookingForCourse) {
    throw new Error("You already have a session booking for this course");
  }

  const sessions = await SessionModel.listByCourse(courseId);
  if (sessions.length === 0) throw new Error("Course has no sessions");

  let status = "CONFIRMED";
  if (!canReserveAll(sessions)) {
    status = "WAITLISTED";
  } else {
    for (const s of sessions) {
      await SessionModel.incrementBookedCount(s._id, 1);
    }
  }

  return BookingModel.create({
    userId,
    courseId,
    type: "COURSE",
    sessionIds: sessions.map((s) => s._id),
    status,
  });
}

export async function bookSessionForUser(userId, sessionId) {
  const session = await SessionModel.findById(sessionId);
  if (!session) throw new Error("Session not found");

  const course = await CourseModel.findById(session.courseId);
  if (!course) throw new Error("Course not found");

  const existingCourseBooking = await BookingModel.findActiveCourseBooking(userId, course._id);
  if (existingCourseBooking) {
    throw new Error("You have already booked the full course");
  }

  const existingSessionBooking = await BookingModel.findActiveSessionBooking(userId, sessionId);
  if (existingSessionBooking) {
    throw new Error("You have already booked this session");
  }

  if (!course.allowDropIn && course.type === "WEEKLY_BLOCK") {
    const err = new Error("Drop-in not allowed for this course");
    err.code = "DROPIN_NOT_ALLOWED";
    throw err;
  }

  let status = "CONFIRMED";
  if ((session.bookedCount ?? 0) >= (session.capacity ?? 0)) {
    status = "WAITLISTED";
  } else {
    await SessionModel.incrementBookedCount(session._id, 1);
  }

  return BookingModel.create({
    userId,
    courseId: course._id,
    type: "SESSION",
    sessionIds: [session._id],
    status,
  });
}