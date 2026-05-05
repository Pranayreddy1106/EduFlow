import { QuizModel } from "../models/Quiz.js";
import { QuizAttemptModel } from "../models/QuizAttempt.js";

export const createQuiz = async (req, res) => {    //only instructor can create quiz for a course
  try {
    const { courseId } = req.params;
    const { questions } = req.body;

    if (!questions || questions.length === 0) {    //validating that questions are provided
      return res.status(400).json({ message: "Questions are required" });
    }

    const existing = await QuizModel.findOne({ courseId });
    if (existing) {
      return res.status(400).json({ message: "Quiz already exists for this course" });
    }

    const quiz = await QuizModel.create({ courseId, questions });

    res.status(201).json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getQuiz = async (req, res) => {     //both instructor and student can view the quiz for a course
  try {
    const { courseId } = req.params;

    const quiz = await QuizModel.findOne({ courseId });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.json({ success: true, quiz });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const attemptQuiz = async (req, res) => {   //only students can attempt the quiz for a course
  try {
    const { courseId } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;

    const quiz = await QuizModel.findOne({ courseId });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    if (!answers || answers.length !== quiz.questions.length) {   //validating that answers
      return res.status(400).json({ message: "Invalid answers" });
    }

    let correct = 0;

    quiz.questions.forEach((q, index) => {
      if (q.correctAnswer === answers[index]) {
        correct++;
      }
    });

    const total = quiz.questions.length;
    const percentage = (correct / total) * 100;   
    const passed = percentage >= 75;

    const attempt = await QuizAttemptModel.create({   //storing the quiz attempt details in the database
      userId,
      courseId,
      answers,
      score: percentage,
      totalQuestions: total,
      passed,
    });

    res.json({
      success: true,
      score: percentage,
      passed,
      attempt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};