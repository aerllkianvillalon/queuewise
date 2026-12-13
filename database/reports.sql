-- Report queries (the same ones the report API uses)
USE queuewise;

-- 1. Busiest hours: numbers taken per hour of the day
SELECT HOUR(created_at) AS hour, COUNT(*) AS total
FROM queue_entries
GROUP BY HOUR(created_at)
ORDER BY hour;

-- 2. Average wait (taken -> called) and average service time (called -> served) per counter
SELECT c.name,
       ROUND(AVG(TIMESTAMPDIFF(SECOND, q.created_at, q.called_at)) / 60, 1) AS avg_wait_minutes,
       ROUND(AVG(TIMESTAMPDIFF(SECOND, q.called_at, q.served_at)) / 60, 1) AS avg_service_minutes
FROM counters c
LEFT JOIN queue_entries q ON q.counter_id = c.id AND q.status = 'served'
GROUP BY c.id, c.name
ORDER BY c.name;

-- 3. Average service time per counter (used by the wait-time estimate)
SELECT counter_id, AVG(TIMESTAMPDIFF(SECOND, called_at, served_at)) / 60 AS avg_service_minutes
FROM queue_entries
WHERE status = 'served'
  AND TIMESTAMPDIFF(SECOND, called_at, served_at) <= 60 * 60 -- skip forgotten ones
GROUP BY counter_id;
