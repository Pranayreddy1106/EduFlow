import { CertificateModel } from "../models/Certificate.js";

export const generateCertificate = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user._id;

    const existing = await CertificateModel.findOne({ userId, courseId });
    if (existing) {
      return res.json(existing);
    }

    const certificateId = `CERT-${Date.now()}-${Math.floor(Math.random() * 1000)}`; // Simple unique ID generation
    const certificate = await CertificateModel.create({
      userId,
      courseId,
      certificateId,
    });

    res.status(201).json(certificate);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCertificate = async (req, res) => { //get certificate by courseId and userId
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    const certificate = await CertificateModel.findOne({ userId, courseId });

    if (!certificate) {
      return res.status(404).json({ message: "Certificate not found" });
    }

    res.json(certificate);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};