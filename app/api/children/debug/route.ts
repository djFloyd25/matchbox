import { NextResponse } from 'next/server';
import pool from '@/lib/db';

/**
 * GET /api/children/debug
 * Debug endpoint to check database state distribution
 */
export async function GET() {
  try {
    // Get total count
    const countResult = await pool.query('SELECT COUNT(*) as total FROM children');
    const total = parseInt(countResult.rows[0].total);

    // Get state distribution
    const stateResult = await pool.query(`
      SELECT state_location, COUNT(*) as count
      FROM children
      GROUP BY state_location
      ORDER BY count DESC
    `);

    // Get status distribution
    const statusResult = await pool.query(`
      SELECT status, COUNT(*) as count
      FROM children
      GROUP BY status
      ORDER BY count DESC
    `);

    // Get age distribution
    const ageResult = await pool.query(`
      SELECT age, COUNT(*) as count
      FROM children
      GROUP BY age
      ORDER BY age ASC
    `);

    // Get sample of 5 children
    const sampleResult = await pool.query(`
      SELECT id, first_name, age, state_location, status, interests
      FROM children
      LIMIT 5
    `);

    return NextResponse.json({
      total,
      states: stateResult.rows,
      statuses: statusResult.rows,
      ages: ageResult.rows,
      sample: sampleResult.rows,
    });

  } catch (error) {
    console.error('Error in debug API:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
