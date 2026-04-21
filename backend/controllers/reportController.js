const Joi = require('joi');
const reportService = require('../services/reportService');

// Validation schema
const reportSchema = Joi.object({
  question: Joi.string().required()
});

async function postReport(req, res) {
  try {
    // Validate input
    const { error, value } = reportSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        message: 'Invalid request: ' + error.details[0].message
      });
    }

    const { question } = value;

    // Get report from service
    const report = await reportService.getReport(question);

    if (report.results.length === 0) {
      return res.status(404).json({ message: 'Data not found' });
    }

    return res.status(200).json({
      results: report.results,
      page_no: report.page_no,
      size: report.size
    });

  } catch (error) {
    console.error('Error in postReport:', error.message);
    return res.status(500).json({ message: 'System error' });
  }
}

module.exports = {
  postReport
};
