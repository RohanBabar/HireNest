import { Offer } from "../models/offer.model.js";
import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";
import { emitToUser } from "../utils/socket.js";
import { pushNotification } from "../utils/notification.js";

const ensureDir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); }

export const createOffer = async (req, res) => {
    try {
        const issuedBy = req.id;
        const { applicationId, roleTitle, salary, joiningDate } = req.body;
        if (!applicationId || !roleTitle || !salary || !joiningDate) {
            return res.status(400).json({ success: false, message: 'Missing fields' });
        }
        const application = await Application.findById(applicationId);
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
        const job = await Job.findById(application.job).populate('company');

        const offer = await Offer.create({
            application: application._id,
            job: job._id,
            candidate: application.applicant,
            issuedBy,
            roleTitle,
            salary,
            joiningDate
        });

        // Generate PDF
        const outDir = path.join(process.cwd(), 'backend', 'uploads', 'offers');
        ensureDir(outDir);
        const pdfPath = path.join(outDir, `${offer._id}.pdf`);
        const doc = new PDFDocument();
        doc.pipe(fs.createWriteStream(pdfPath));
        doc.fontSize(20).text('Offer Letter', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Candidate ID: ${application.applicant}`);
        doc.text(`Company: ${job.company?.name || ''}`);
        doc.text(`Role: ${roleTitle}`);
        doc.text(`Salary: ${salary} LPA`);
        doc.text(`Joining Date: ${new Date(joiningDate).toDateString()}`);
        doc.text(`Job Title: ${job.title}`);
        doc.end();

        offer.pdfUrl = `/api/v1/offer/${offer._id}/pdf`;
        await offer.save();

        emitToUser(application.applicant, 'offer:issued', { offerId: offer._id });
        await pushNotification({
            userId: application.applicant,
            type: 'offer',
            title: 'Offer Letter Issued',
            message: `Offer for ${job.title} is ready.`,
            metadata: { offerId: offer._id }
        });

        return res.status(201).json({ success: true, message: 'Offer generated', offerId: offer._id });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const getMyOffers = async (req, res) => {
    try {
        const userId = req.id;
        const user = await User.findById(userId);
        const filter = user?.role === 'recruiter' ? { issuedBy: userId } : { candidate: userId };
        const offers = await Offer.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, offers });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const downloadOfferPdf = async (req, res) => {
    try {
        const { id } = req.params;
        const filePath = path.join(process.cwd(), 'backend', 'uploads', 'offers', `${id}.pdf`);
        if (!fs.existsSync(filePath)) return res.status(404).json({ success: false, message: 'File not found' });
        res.setHeader('Content-Type', 'application/pdf');
        fs.createReadStream(filePath).pipe(res);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export const updateOfferStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const offer = await Offer.findById(id);
        if (!offer) return res.status(404).json({ success: false, message: 'Offer not found' });
        offer.status = status;
        await offer.save();
        emitToUser(offer.issuedBy, 'offer:responded', { offerId: offer._id, status });
        await pushNotification({
            userId: offer.issuedBy,
            type: 'offer',
            title: 'Offer Response',
            message: `Candidate ${status} the offer.`,
            metadata: { offerId: offer._id }
        });
        return res.status(200).json({ success: true, message: 'Offer updated' });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
}





