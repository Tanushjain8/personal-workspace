export const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
    });
};

export const getRandomValue = (min, max, decimals = 0) => {
    return (Math.random() * (max - min) + min).toFixed(decimals);
};