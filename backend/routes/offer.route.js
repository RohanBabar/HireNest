import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import isRecruiterApproved from "../middlewares/isRecruiterApproved.js";
import { createOffer, downloadOfferPdf, getMyOffers, updateOfferStatus } from "../controllers/offer.controller.js";

const router = express.Router();

router.route('/')
  .get(isAuthenticated, getMyOffers)
  .post(isAuthenticated, isRecruiterApproved, createOffer);

router.route('/:id/pdf').get(downloadOfferPdf);
router.route('/:id/status').post(isAuthenticated, updateOfferStatus);

export default router;





