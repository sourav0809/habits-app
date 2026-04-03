export interface UserFood {
    id: string;
    userId: string;
    name: string;
    caloriesPerGram: number;
    defaultQuantity: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface FoodConsumption {
    id: string;
    userId: string;
    userFoodId: string;
    dateAndTime: string;
    quantity: number;
    totalCalories: number;
    foodInfo?: UserFood; // Optional joined info
}

export interface WaterConsumption {
    id: string;
    userId: string;
    amountMl: number;
    dateAndTime: string;
}

export interface UserGoal {
    id: string;
    userId: string;
    targetWaterMl: number;
    targetCalories: number;
}

export interface DailySummary {
    date: string;
    totalCalories: number;
    totalWaterMl: number;
    goalCalories: number;
    goalWaterMl: number;
}
