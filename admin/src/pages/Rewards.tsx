import { useSearchParams } from "react-router-dom"
import { RiTrophyLine } from "@remixicon/react"

import { AchievementsPanel } from "@/components/rewards/AchievementsPanel"
import { ChallengesPanel } from "@/components/rewards/ChallengesPanel"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function Rewards() {
  const [params, setParams] = useSearchParams()
  const activeTab = params.get("tab") === "challenges" ? "challenges" : "achievements"

  function handleTabChange(tab: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (tab === "challenges") next.set("tab", tab)
        else next.delete("tab")
        return next
      },
      { replace: true }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <RiTrophyLine className="size-5" aria-hidden="true" />
        <h1 className="text-title-1-semibold">Rewards</h1>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex flex-col gap-6"
      >
        <TabsList className="w-fit">
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
        </TabsList>
        <TabsContent value="achievements">
          <AchievementsPanel />
        </TabsContent>
        <TabsContent value="challenges">
          <ChallengesPanel />
        </TabsContent>
      </Tabs>
    </div>
  )
}
