const getCountdown = (req, res) => {
    const releaseDate = new Date("2026-12-16T00:00:00+02:00");
    const currentDate = new Date();

    let remaining = releaseDate - currentDate;

    if (remaining < 0) {
        remaining = 0;
    }

    const totalSeconds = (remaining - remaining % 1000) / 1000;

    const days = (totalSeconds - totalSeconds % 86400) / 86400;

    const remainingSeconds = totalSeconds % 86400;

    const hours = (remainingSeconds - remainingSeconds % 3600) / 3600;

    const minutes = (remainingSeconds % 3600 - remainingSeconds % 60) / 60;

    const seconds = remainingSeconds % 60;

    res.status(200).json({
        status: "success",
        data: {
            days,
            hours,
            minutes,
            seconds
        }
    });
};

module.exports = { getCountdown };