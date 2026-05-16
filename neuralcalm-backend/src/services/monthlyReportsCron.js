import cron from 'node-cron';
import * as usersModel from '../models/usersModel.js';
import * as reportsModel from '../models/reportsModel.js';
import { generateMonthlyReportForUser } from '../models/monthlyReportGenerator.js';
import { getPrevMonthKey, getMonthNumbersForMonthKey } from '../utils/monthUtils.js';

export const startMonthlyReportsCron = (logger = console) => {
  // Runs at 00:05 on 1st of each month
  cron.schedule('5 0 1 * *', async () => {
    try {
      const activeUserIds = await usersModel.getActiveUsersForMonthlyReports();

      // Generate previous month's report
      const thisMonthKey = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
      const prevMonthKey = getPrevMonthKey(thisMonthKey);
      const prevMeta = getMonthNumbersForMonthKey(prevMonthKey);

      let generatedCount = 0;

      for (const userId of activeUserIds) {
        // Check cache before heavy computation
        const existing = await reportsModel.getMonthlyReport(userId, prevMonthKey);
        if (existing) continue;

        const generated = await generateMonthlyReportForUser({
          userId,
          monthKey: prevMonthKey,
          monthMeta: { ...prevMeta, prevYm: getMonthNumbersForMonthKey(getPrevMonthKey(prevMonthKey)).ym }
        });

        await reportsModel.upsertMonthlyReport({
          userId,
          month: prevMonthKey,
          avgStress: generated.avgStress,
          avgHeartRate: generated.avgHeartRate,
          analysisCount: generated.analysisCount,
          improvementRate: generated.improvementRate,
          bestDay: generated.bestDay,
          worstDay: generated.worstDay,
          consistencyScore: generated.consistencyScore,
          dailyData: generated.dailyData
        });

        generatedCount++;
      }

      logger.log(`Monthly reports generated for ${generatedCount} users`);
    } catch (err) {
      logger.error('Monthly reports cron failed:', err);
    }
  });
};

