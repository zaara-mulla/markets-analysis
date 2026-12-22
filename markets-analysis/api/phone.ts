
import { BigQuery } from "@google-cloud/bigquery";

export default async function handler(req: any, res: any) {
  try {
    const base64 = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_BASE64;

    if (!base64) {
      throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON_BASE64 is missing");
    }

    const credentials = JSON.parse(
      Buffer.from(base64, "base64").toString("utf8")
    );

    const bigquery = new BigQuery({
      projectId: "markets-analysis-517918",
      credentials,
    });

    const query = `
      SELECT *
      FROM \`markets-analysis-517918.markets_analysis.products\`
      LIMIT 20
    `;

    const [rows] = await bigquery.query({ query });

    return res.status(200).json({
      success: true,
      count: rows.length,
      phones: rows,
    });
  } catch (error) {
    console.error("BigQuery error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch phones from BigQuery",
    });
  }
}
