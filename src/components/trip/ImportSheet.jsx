import MenuRow from '../ui/MenuRow.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';

/** 여행이 없을 때, 전에 쓰던 일정을 가져오는 방법을 고른다. */
export default function ImportSheet({ onPaste, onBackup, onClose }) {
  return (
    <Sheet label="쓰던 일정 불러오기" onClose={onClose}>
      <SheetHeader title="쓰던 일정 불러오기" onClose={onClose} />
      <ul>
        <MenuRow
          opens
          icon="form"
          name="복사한 일정 붙여넣기"
          note="다른 폰이나 친구에게 받은 일정"
          onClick={onPaste}
        />
        <MenuRow
          opens
          icon="save"
          name="백업 파일 고르기"
          note="파일로 저장해 둔 여행 전체"
          onClick={onBackup}
        />
      </ul>
    </Sheet>
  );
}
