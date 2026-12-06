import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.FileReader;
import java.io.IOException;
import java.io.ObjectInputStream;
import java.io.ObjectOutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.io.Serializable;
import java.util.Base64;

public class Francois {
    public static void main(String[] args) throws IOException {
        new Francois().run();
    }

    private void run() throws IOException {
        BufferedReader file = new BufferedReader(new FileReader("francois.dat"));
        PrintWriter out = new PrintWriter(new BufferedWriter(new OutputStreamWriter(System.out)));

        solve(file, out);

        file.close();
        out.close();
    }

    public void solve(BufferedReader file, PrintWriter out) throws IOException {
        int n = Integer.parseInt(file.readLine());
        for (int i = 0; i < n; i++) {
            String byteStream = file.readLine();
            Object o = null;
            try {
                o = Serializer.unmarshall(byteStream);
            } catch (Exception e) {
                out.println("Come on problem setter, get your classes straight!");
                continue;
            }

            CustomLinkedList list = null;
            if (o instanceof CustomLinkedList) {
                list = CustomLinkedList.class.cast(o);
            } else {
                out.println("Come on problem setter, get your classes straight!");
                continue;
            }
            out.println(Serializer.marshall(list.reverse()));
        }
    }
}

class Serializer {
    public static String marshall(Serializable o) throws IOException {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        ObjectOutputStream oos = new ObjectOutputStream(baos);
        oos.writeObject(o);
        String encodedData = Base64.getEncoder().encodeToString(baos.toByteArray());
        baos.close();
        oos.close();
        return encodedData;
    }

    public static Object unmarshall(String s) throws ClassNotFoundException, IOException {
        byte[] data = Base64.getDecoder().decode(s);
        ByteArrayInputStream bais = new ByteArrayInputStream(data);
        ObjectInputStream ois = new ObjectInputStream(bais);
        Object o = ois.readObject();
        bais.close();
        ois.close();
        return o;
    }
}

class CustomLinkedList implements Serializable {
    public static final long serialVersionUID = 1L;

    static class Node implements Serializable {
        public static final long serialVersionUID = 1L;
		
        private int value;
        private Node next;

        public Node(int value, Node next) {
            this.value = value;
            this.next = next;
        }
    }

    private Node head, tail;

    public CustomLinkedList() {
        head = null;
        tail = null;
    }

    public void add(int value) {
        Node newNode = new Node(value, null);
        if (head == null) {
            head = newNode;
            tail = newNode;
        } else {
            tail.next = newNode;
            tail = newNode;
        }
    }

    public CustomLinkedList reverse() {
        CustomLinkedList reversed = new CustomLinkedList();
        Node current = head;
        while (current != null) {
            Node newNode = new Node(current.value, reversed.head);
            if(reversed.tail == null) {
                reversed.tail = newNode;
            }
            reversed.head = newNode;
            current = current.next;
        }
        return reversed;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        sb.append('[');
        Node current = head;
        while (current != null) {
            sb.append(current.value);
            current = current.next;
            if (current != null) {
                sb.append(", ");
            }
        }
        sb.append(']');
        return sb.toString();
    }
}