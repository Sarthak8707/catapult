import { create } from "zustand"; 

type Preference = {
    globalProjectID: number
    setGlobalProjectID: (id: number) => void;
}

export const usePreferenceStore = create<Preference>((set) => ({

    globalProjectID: 0,

    setGlobalProjectID: (id) => {
        set((state) => ({
            globalProjectID: id
        }))
    }

}))