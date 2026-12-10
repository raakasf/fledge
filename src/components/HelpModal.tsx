import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const rect = dlg.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className="dialog-header">
        <div>
          <h2 id={titleId}>🐣 About Fledge & Parent Guide</h2>
          <p className="module-sub">Learn together with parents first, then fly free!</p>
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close help">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="help-body">
        <p className="help-notice">PLEASE READ THESE INSTRUCTIONS BEFORE STARTING</p>
        <div className="help-card">
          <h3>💛 Why We Built Fledge</h3>
          <p>
            Kids start out needing a parent right beside them to read every word. Fledge was created
            so anyone can use it for free—
            <a
              href="https://github.com/raakasf/fledge"
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>open-source</strong>
            </a>{' '}
            (GPLv3), with no ads, no subscription model, a strong emphasis on privacy, and{' '}
            <strong>works offline</strong> once opened (great for flights and road trips!)—to help
            you guide your child step by step until they no longer need you to read for them and can
            take off on their own.
          </p>
          <p>
            Giving a phone or tablet to a child is a very personal decision, and adult supervision
            is always recommended. You don’t even have to hand over the device—you can hold the
            phone or tablet and tap through everything for them while they read and play alongside
            you.
          </p>
          <p>
            <strong>No account needed:</strong> Because Fledge has no login or cloud tracking, your
            stars, settings, and voice recordings are saved directly on this device in your browser.
            Closing the tab is completely fine—just avoid using Private/Incognito mode or clearing
            site data for this page, and stick to the same browser and device to keep your
            progress.
          </p>
          <p>
            <strong>Acknowledgements:</strong> Inspired by classic phonics-first approaches such as{' '}
            <a
              href="https://www.amazon.com/Teach-Your-Child-Read-Lessons/dp/B0C5NSD681"
              target="_blank"
              rel="noopener noreferrer"
            >
              <em>Teach Your Child to Read in 100 Easy Lessons</em>
            </a>{' '}
            (regular link—we do not earn anything or benefit from it) and traditional sight word
            flash cards. Fledge is an independent, free project and is not affiliated with or
            endorsed by their authors or publishers.
          </p>
        </div>

        <div className="help-card">
          <h3>🪜 How to Use Fledge</h3>
          <p>
            <strong>Lessons vs. Topics:</strong> A <strong>Lesson</strong> is a full learning unit
            (there are 10 progressive lessons in <em>Phonics, Blending &amp; Affixes</em>), and each{' '}
            <strong>Topic</strong> is one small step inside that lesson—like a set of sounds, a{' '}
            <em>Blend Sounds</em> practice, or a <em>Story Time</em>.
          </p>
          <p>
            <strong>Device tip:</strong> A tablet (or larger screen) is preferred over a phone—the
            bigger letters and cards are much easier for little eyes to read alongside you. On iOS
            (iPhone/iPad), tap <strong>Share → Add to Home Screen</strong> in Safari to launch Fledge
            full-screen like an app (or <strong>Add to Home screen</strong> in Chrome on Android).
            You can also mirror or cast to a TV using <strong>AirPlay</strong> (Apple TV) or{' '}
            <strong>Chromecast</strong> so your child can read on the big screen while you tap from
            your phone or tablet.
          </p>
          <ol>
            <li>
              <strong>Preview &amp; practice beforehand:</strong> Run through the lesson or topic
              on your own for a minute first so you’re comfortable with each sound before sitting
              down with your child.
            </li>
            <li>
              <strong>Pick a lesson, then a topic:</strong> Start with Lesson 1 and tap the first
              sounds topic.
            </li>
            <li>
              <strong>Say each sound for 3–5 seconds:</strong> Hold continuous sounds smoothly (like{' '}
              <code>/m/</code>, <code>/s/</code>, <code>/a/</code>) and have your child say the
              sound with you until they know it comfortably.
            </li>
            <li>
              <strong>Move to Blend Sounds (continuous, in one breath):</strong> After your child
              has mastered the sounds, open <strong>Blend Sounds</strong> to put them together into
              words. The sounds should flow continuously in <strong>one breath with no break</strong>{' '}
              between them (e.g., <em>“mmmaaat” → “mat”</em>). If your child pauses or misses a
              sound, gently <strong>correct them immediately</strong> and have them try again right
              away.
            </li>
            <li>
              <strong>Practice writing the sounds at the end:</strong> Finish up by having your child
              write the letters/sounds they just learned on paper or a whiteboard—writing is a
              great exercise to lock in what they hear and read!
            </li>
            <li>
              <strong>Praise, patience, hugs &amp; kisses:</strong> Learning to read can feel hard
              and frustrating for little ones. Celebrate every try, stop before anyone gets
              frustrated, and remember that hugs and kisses work very well!
            </li>
            <li>
              <strong>Watch for 🤡 Funny Words:</strong> Some words (like <em>to</em>, <em>of</em>,{' '}
              <em>said</em>, <em>was</em>) don’t quite match the letter sounds we’ve learned yet.
              Call them <strong>Funny Words</strong> together—smile, tell your child how we say
              the word, and keep reading!
            </li>
          </ol>
        </div>

        <div className="help-card">
          <h3>📅 Daily Rhythm, Progression &amp; Sticker Rewards</h3>
          <ul>
            <li>
              <strong>Go slow:</strong> Do just <strong>1 topic per day</strong> (5–10 minutes) so
              it always feels like play, never a chore.
            </li>
            <li>
              <strong>Follow the steps &amp; revisit:</strong>{' '}
              <strong>Phonics, Blending &amp; Affixes</strong> is Step 1—split into{' '}
              <strong>10 lessons</strong>, where each <strong>topic</strong> is a subsection. Keep
              practicing the same sounds until your child has learned them.{' '}
              <a
                href="https://en.wikipedia.org/wiki/Spaced_repetition"
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>Spaced repetition</strong>
              </a>{' '}
              works wonders, so revisiting earlier topics and lessons is encouraged. Only use{' '}
              <strong>Blend Sounds</strong> after mastering all the sounds in a lesson, and then
              proceed to mini reads or stories.
            </li>
            <li>
              <strong>Practice during travel or free time:</strong> Play quick letter-sound or
              blending games out loud during car rides, walks, or wait times—kids love practicing
              sounds without a screen too! <strong>Never use the app while driving</strong>; keep
              your eyes on the road and play out loud instead.
            </li>
            <li>
              <strong>Print flashcards for reinforcement:</strong> Use the{' '}
              <a
                href={`${import.meta.env.BASE_URL}fledge-flashcards.pdf`}
                download="fledge-flashcards.pdf"
              >
                <strong>Download (⬇️)</strong>
              </a>{' '}
              button at the top to print lesson flashcards at home—great for screen-free review and
              reinforcement.
            </li>
            <li>
              <strong>Celebrate with a sticker:</strong> Reward your child with a real sticker or
              high-five after finishing a topic, and celebrate with a little surprise for major
              milestones!
            </li>
          </ul>
        </div>

        <div className="help-card">
          <h3>🎬 Story Scenes &amp; Silly Questions</h3>
          <p>
            In <strong>Story Time</strong>, the animated scene stays hidden until you tap{' '}
            <strong>Reveal Story Scene</strong>. Have your child read the words first (so they
            don’t guess from the picture!), then reveal the scene together and talk about what is
            happening.
          </p>
          <ul>
            <li>
              <strong>Lessons 1–5:</strong> Have your child sound out the story{' '}
              <strong>word by word</strong>, saying the actual word at the end of each word. Then
              you read the whole story back to them like a <strong>storyteller—with expression
              and intonation</strong>.
            </li>
            <li>
              <strong>Lessons 6–10:</strong> Have your child sound out any tricky words first, then{' '}
              <strong>read each full sentence</strong> themselves. Pause at the end of each
              sentence to ask fun or silly questions!
            </li>
          </ul>
          <p>
            You may also notice wider spaces between words in early lessons—this is intentional so
            beginners can clearly see that each word is separate, before spacing narrows to normal
            in later lessons.
          </p>
        </div>

        <div className="help-card">
          <h3>🎙️ Why Record Your Own Voice?</h3>
          <p>
            Children learn faster and stay more engaged when they hear a parent’s warm, familiar
            voice instead of stock computer audio. Plus, continuous phonics sounds like{' '}
            <code>/m/</code>, <code>/s/</code>, <code>/a/</code>, and <code>/sh/</code> work best
            when held smoothly for <strong>3–5 seconds</strong> (in{' '}
            <strong>⚙️ → Record Sounds</strong>)—something synthetic TTS can’t do naturally.{' '}
            <em>Tip: recording on a phone usually works much better than a laptop microphone.</em>
          </p>
          <p>
            <strong>Spot an incorrect sound?</strong> Built-in computer voices can occasionally
            mispronounce a sound or short word. Parents should model the correct sound directly (or
            record your own in <strong>⚙️ → Record Sounds</strong>) and tap the{' '}
            <strong>Send Feedback (✉️)</strong> button at the top to report it so we can fix it!
          </p>
          <p>
            <strong>Want to help?</strong> Young children often respond especially well to warm,
            clear female voices. If you’re a native speaker and would like to contribute recordings
            for <strong>Start Here (10 Lessons)</strong>, it would be deeply appreciated—ideally
            all sounds and words should be recorded by the <strong>same person</strong> so the voice
            stays consistent. Just attach your audio clips using the{' '}
            <strong>Send Feedback (✉️)</strong> button at the top!
          </p>
          <p>
            <strong>For parents:</strong>{' '}
            <a
              href="https://youtu.be/xG4q5_TLHRw"
              target="_blank"
              rel="noopener noreferrer"
            >
              watch the author of “Teach Your Child to Read in 100 Easy Lessons” demonstrate the
              sounds on YouTube
            </a>{' '}
            •{' '}
            <a
              href="https://startreading.com/videos-supplementary-material_v1/"
              target="_blank"
              rel="noopener noreferrer"
            >
              more resources for parents
            </a>
            .
          </p>
        </div>

        <div className="help-card">
          <h3>🎲 Fun Revision Games</h3>
          <p>
            The <strong>Quiz</strong>, <strong>Wheel</strong>, and <strong>Letter Die</strong>{' '}
            activities are meant to be playful <strong>revisions and fun games</strong> for kids—use
            them anytime to review sounds together and keep learning lighthearted.
          </p>
        </div>

        <div className="help-footer">
          <button type="button" className="primary-action-btn" onClick={onClose}>
            Got It, Let’s Start! 👍
          </button>
        </div>
      </div>
    </dialog>
  );
}
