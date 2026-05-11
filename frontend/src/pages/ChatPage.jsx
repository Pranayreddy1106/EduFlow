import Navbar from '../components/common/Navbar';

export default function ChatPage() {
  return (
    <div>
      <Navbar />

      <div className='grid grid-cols-12 gap-6 p-6 h-[calc(100vh-80px)]'>
        <div className='col-span-3 bg-card rounded-3xl border border-border overflow-hidden flex flex-col'>
          <div className='p-6 border-b border-border'>
            <h2 className='text-2xl font-bold'>Messages</h2>
          </div>

          <div className='flex-1 overflow-y-auto space-y-2 p-4'>
            {[1, 2, 3, 4, 5].map((chat) => (
              <div
                key={chat}
                className='p-4 rounded-xl bg-dark border border-border hover:border-primary cursor-pointer transition'
              >
                <p className='font-semibold'>Room {chat}</p>
                <p className='text-sm text-gray-400'>Last message...</p>
              </div>
            ))}
          </div>
        </div>

        <div className='col-span-9 bg-card rounded-3xl border border-border flex flex-col'>
          <div className='p-6 border-b border-border'>
            <h2 className='text-2xl font-bold'>General Chat</h2>
          </div>

          <div className='flex-1 overflow-y-auto p-6 space-y-4'>
            <div className='text-center text-gray-400'>
              <p>Chat messages will appear here</p>
            </div>
          </div>

          <div className='p-6 border-t border-border flex gap-3'>
            <input
              type='text'
              placeholder='Type a message...'
              className='flex-1 bg-dark border border-border rounded-xl p-4 outline-none focus:border-primary transition'
            />
            <button className='bg-primary px-6 py-4 rounded-xl font-semibold hover:bg-purple-700 transition'>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}