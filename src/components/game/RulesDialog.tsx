import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RulesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const RulesDialog = ({ open, onOpenChange }: RulesDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-w-[90vw] max-h-[70vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>How to Play Word Flood</DialogTitle>
        </DialogHeader>
        <div className="overflow-y-auto flex-1 -mr-2 pr-2">
          <DialogDescription asChild>
            <div className="space-y-4 text-base text-muted-foreground">
              <p>
                Word Flood is a word-finding game where you need to create words before the board fills up!
              </p>
              
              <div className="space-y-2">
                <h3 className="font-semibold">Rules:</h3>
                <ul className="list-disc pl-5 space-y-1 text-left">
                  <li>Click letters to form words (minimum 3 letters)</li>
                  <li>Submit valid words to clear those letters from the board</li>
                  <li>New letters will flood the board over time</li>
                  <li>New letters start at one every 1.25 seconds, arrive 0.10 seconds faster after every 750 points, and never arrive faster than one every 0.65 seconds</li>
                  <li>Game ends when the board fills up completely</li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">Scoring:</h3>
                <p className="text-left">Longer words are worth significantly more points!</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-left text-sm pl-2">
                  <span>3 letters</span><span className="font-medium">30 pts</span>
                  <span>4 letters</span><span className="font-medium">50 pts</span>
                  <span>5 letters</span><span className="font-medium">70 pts</span>
                  <span>6 letters</span><span className="font-medium">95 pts</span>
                  <span>7 letters</span><span className="font-medium">125 pts</span>
                  <span>8 letters</span><span className="font-medium">160 pts</span>
                  <span>9 letters</span><span className="font-medium">200 pts</span>
                  <span>10+ letters</span><span className="font-medium">240+ pts</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold">Tips:</h3>
                <ul className="list-disc pl-5 space-y-1 text-left">
                  <li>Focus on clearing longer words for higher scores</li>
                  <li>Keep an eye on empty spaces - they'll fill up quickly!</li>
                  <li>Sign in to save your high scores</li>
                </ul>
              </div>
            </div>
          </DialogDescription>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RulesDialog;