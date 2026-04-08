import { Router } from "express";
import {
  organiserDashboardPage,
  showNewCoursePage,
  postNewCourse,
  showNewSessionPage,
  postNewSession,
  organiserCourseParticipantsPage,
  postDeleteCourse,
  organiserManageSessionsPage,
  postDeleteSession,
  showEditSessionPage,
  postEditSession,
  organiserManageUsersPage,
  postCreateOrganiser,
  postDeleteUser,
} from "../controllers/organiserController.js";
import { requireOrganiser } from "../middlewares/requireOrganiser.js";

const router = Router();

router.get("/", requireOrganiser, organiserDashboardPage);

router.get("/courses/new", requireOrganiser, showNewCoursePage);
router.post("/courses/new", requireOrganiser, postNewCourse);

router.get("/courses/:id/sessions/new", requireOrganiser, showNewSessionPage);
router.post("/courses/:id/sessions/new", requireOrganiser, postNewSession);

router.get("/courses/:id/participants", requireOrganiser, organiserCourseParticipantsPage);
router.post("/courses/:id/delete", requireOrganiser, postDeleteCourse);

router.get("/courses/:id/sessions", requireOrganiser, organiserManageSessionsPage);
router.post("/courses/:id/sessions/:sessionId/delete", requireOrganiser, postDeleteSession);

router.get("/courses/:id/sessions/:sessionId/edit", requireOrganiser, showEditSessionPage);
router.post("/courses/:id/sessions/:sessionId/edit", requireOrganiser, postEditSession);

router.get("/users", requireOrganiser, organiserManageUsersPage);
router.post("/users/organisers/new", requireOrganiser, postCreateOrganiser);
router.post("/users/:userId/delete", requireOrganiser, postDeleteUser);

export default router;