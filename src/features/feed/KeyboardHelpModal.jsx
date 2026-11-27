import Modal from '../../components/Modal';
import './KeyboardHelpModal.css';

const SHORTCUTS = [
  ['j', 'Next story'],
  ['k', 'Previous story'],
  ['o', 'Open the story link'],
  ['c', 'Open comments'],
  ['b', 'Toggle bookmark'],
  ['?', 'Show this help'],
  ['Esc', 'Close dialogs'],
];

export default function KeyboardHelpModal({ onClose }) {
  return (
    <Modal title="Keyboard shortcuts" onClose={onClose}>
      <dl className="shortcut-list">
        {SHORTCUTS.map(([key, description]) => (
          <div key={key} className="shortcut-list__row">
            <dt>
              <kbd>{key}</kbd>
            </dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
